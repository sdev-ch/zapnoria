/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;
/** Pure remote navigation logic, independently testable without Android. */
final class RemoteNavigation {
    private RemoteNavigation(){}
    static int wrap(int current,int delta,int size){if(size<=0)return -1;long n=((long)current+delta)%size;return (int)(n<0?n+size:n);}
    static int channelNumber(String digits,int size){if(digits==null||digits.isEmpty()||digits.length()>5||size<=0)return -1;for(int i=0;i<digits.length();i++)if(digits.charAt(i)<'0'||digits.charAt(i)>'9')return -1;int n=Integer.parseInt(digits);return n>=1&&n<=size?n-1:-1;}
    static int move(int selected,int count,int dx,int dy){if((count!=1&&count!=2&&count!=4)||selected<0||selected>=count)return -1;if(count==1)return 0;if(dx!=0&&dy!=0)return selected;int col=selected%2,row=selected/2;int c=col+Integer.signum(dx),r=row+Integer.signum(dy);if(c<0||c>1||r<0||r>=(count==4?2:1))return selected;return r*2+c;}
}
